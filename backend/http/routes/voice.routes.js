import express from "express";
import twilio from "twilio";
import prisma from "../../prisma/client.js";
import { analyzeComplaint } from "../services/aiUnderstanding.service.js";
import { getOrCreateSession, updateSession } from "../services/session.service.js";
import { generateSessionSummary } from "../services/sessionSummary.service.js";

const router = express.Router();
router.use(twilio.webhook({ protocol: "https" }));
const VoiceResponse = twilio.twiml.VoiceResponse;

router.post("/incoming-call", async (req, res) => {
  const twiml = new VoiceResponse();
  const callerPhone = req.body.From;

  
  if (!callerPhone) {
    twiml.say("We could not identify your phone number.");
    res.type("text/xml");
    return res.send(twiml.toString());
  }

  // 🧠 Step 8.1 + 8.2 — fetch session
  const session = await getOrCreateSession(callerPhone);
  const step = session.currentStep;
  const context = session.context || {};

  // Ask for confirmation only if a complaint is actually pending verification
  const pending = await prisma.complaint.findFirst({
    where: {
      citizenPhone: callerPhone,
      status: "RESOLVED_PENDING_VERIFICATION",
    },
    orderBy: { createdAt: "desc" },
  });

  if (pending) {
    const gather = twiml.gather({
      input: "speech",
      action: `/voice/verify?complaintId=${pending.id}`,
      method: "POST",
      language: "en-IN",
    });
    gather.say("Please confirm if your issue has been resolved. Say yes or no.");

    res.type("text/xml");
    return res.send(twiml.toString());
  }

  // 🧹 STEP 8.3 — SESSION TTL (24 hours)
  const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
  const now = Date.now();

  if (
    session.lastActiveAt &&
    now - new Date(session.lastActiveAt).getTime() > TWENTY_FOUR_HOURS
  ) {
    const wasResolved = context.lastOutcome === "RESOLVED_CONFIRMED";

    await updateSession(callerPhone, {
      currentStep: "START",
      context: {},
    });

    if (wasResolved) {
      twiml.say(
        "Welcome back. I see that your last complaint was already resolved."
      );
    }

    const gather = twiml.gather({
      input: "speech",
      action: "/voice/complaint-text",
      method: "POST",
      language: "en-IN",
      speechTimeout: "auto",
    });
    gather.say("Please tell us your complaint after the beep.");

    res.type("text/xml");
    return res.send(twiml.toString());
  }


  // 🔁 STEP 8.2b — RESUME LOGIC

  // Case 1: Complaint already registered

  if (step === "VERIFICATION_COMPLETED") {
    await updateSession(callerPhone, {
      currentStep: "START",
      context: {},
    });
  }

  // 🔹 Default: fresh / restart complaint flow
  await updateSession(callerPhone, {
    currentStep: "AWAITING_COMPLAINT",
    context,
  });

  const gather = twiml.gather({
    input: "speech",
    action: "/voice/complaint-text",
    method: "POST",
    language: "en-IN",
    speechTimeout: "auto",
  });

  gather.say(
    "Welcome to Aapka Sahayak. Please tell us your complaint after the beep."
  );

  // Fallback
  twiml.say("We did not receive your complaint. Please try again.");

  res.type("text/xml");
  res.send(twiml.toString());
});

router.post("/complaint-text", async (req, res) => {
  const twiml = new VoiceResponse();

  try {
    const callerPhone = req.body.From;
    // 🧠 Step 8.1 — session fetch
    const session = await getOrCreateSession(callerPhone);

    // attach to request (mental model)
    const sessionContext = session.context || {};
    let sessionStep = session.currentStep || "START";

    const speechText = req.body.SpeechResult;

    if (!speechText) {
      twiml.say("Sorry, I could not understand your complaint.");
      res.type("text/xml");
      return res.send(twiml.toString());
    }

    const citizen = await prisma.citizen.findFirst({
      where: { phone: callerPhone },
    });

    if (!citizen) {
      twiml.say("We could not find your profile. Please register first.");
      res.type("text/xml");
      return res.send(twiml.toString());
    }

    // ✅ Always save complaint first
    const complaint = await prisma.complaint.create({
      data: {
        description: speechText,
        category: "UNCLASSIFIED",
        citizenId: citizen.id,
        citizenPhone: callerPhone,
      },
    });
    sessionContext.complaintId = complaint.id;
    sessionStep = "COMPLAINT_REGISTERED";

    await prisma.callLog.create({
      data: {
        callSid: req.body.CallSid,
        complaintId: complaint.id,
        direction: "INBOUND",
        speechResult: speechText,
      },
    });

    let finalCategory = "OTHER";

    // 🧠 AI (NON-BLOCKING)
    try {
      const aiResult = await analyzeComplaint(speechText);
      finalCategory = aiResult.category;

      await prisma.complaint.update({
        where: { id: complaint.id },
        data: { category: finalCategory },
      });
      await prisma.callLog.update({
        where: { callSid: req.body.CallSid },
        data: {
          aiDecision: finalCategory,
          confidence: aiResult.confidence ?? null,
        },
      });

    } catch (aiErr) {
      console.error("AI error:", aiErr.message);
    }

    // ✅ ALWAYS respond to Twilio
    twiml.say(
      `Thank you. I have registered your complaint related to ${finalCategory
        .replace("_", " ")
        .toLowerCase()}. Our team will take action shortly.`
    );
    await updateSession(callerPhone, {
      currentStep: sessionStep,
      context: sessionContext,
    });
  } catch (err) {
    console.error("Webhook crash:", err.message);

    // 🚑 LAST RESORT
    twiml.say(
      "Your complaint has been recorded. We faced a temporary issue, but our team will take action."
    );
  }

  res.type("text/xml");
  res.send(twiml.toString());
});

router.post("/outbound", async (req, res) => {
  try {
    const complaintId = req.query.complaintId;
    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
      select: { citizenPhone: true },
    });
    if (!complaint) {
      throw new Error("Complaint not found");
    }

    const callerPhone = complaint.citizenPhone;

    await updateSession(callerPhone, {
      currentStep: "AWAITING_VERIFICATION",
      context: {
        complaintId,
      },
    });

    const twiml = new VoiceResponse();

    twiml.say(
      {
        voice: "alice",
        language: "en-IN",
      },
      "Hello. This is Aapka Sahayak calling from the Municipal Corporation. " +
      "Your complaint has been marked as resolved. " +
      "Please say YES if the issue is resolved, or NO if it is not."
    );

    twiml.gather({
      input: "speech",
      timeout: 5,
      action: `${process.env.NGROK_URL}/voice/verify?complaintId=${req.query.complaintId}`,
      method: "POST",
    });

    res.type("text/xml");
    res.send(twiml.toString());
  }
  catch (err) {
    console.error("Voice outbound error:", err);
    res.status(500).send("Voice error");
  }
});

router.post("/verify", async (req, res) => {
  console.log("========== VOICE VERIFY HIT ==========");
  console.log("QUERY:", req.query);
  console.log("BODY:", req.body);

  const twiml = new VoiceResponse();

  // On calls we place, From is our Twilio number and To is the citizen
  const isOutbound = req.body.Direction?.startsWith("outbound");
  const callerPhone = isOutbound ? req.body.To : req.body.From;
  const speech = (req.body.SpeechResult || "").toLowerCase();
  const complaintId = req.query.complaintId;

  if (!complaintId) {
    console.log("❌ NO COMPLAINT ID");
    twiml.say("Sorry, we could not identify your complaint.");
    res.type("text/xml");
    return res.send(twiml.toString());
  }

  console.log("✅ COMPLAINT ID:", complaintId);
  console.log("🎙 SPEECH:", speech);

  const saidNo = /\b(no|not)\b/.test(speech);
  const saidYes = !saidNo && /\byes\b/.test(speech);
  const decision = saidYes ? "CONFIRMED" : saidNo ? "REJECTED" : "UNCLEAR";
  const log = {
    aiDecision: decision,
    verifiedAt: decision === "UNCLEAR" ? null : new Date(),
  };

  await prisma.callLog.upsert({
    where: { callSid: req.body.CallSid },
    update: log,
    create: { callSid: req.body.CallSid, complaintId, direction: isOutbound ? "OUTBOUND" : "INBOUND", ...log },
  });

  if (decision !== "UNCLEAR") {
    await prisma.complaint.update({
      where: { id: complaintId },
      data: { status: saidYes ? "RESOLVED_CONFIRMED" : "REOPENED" },
    });
  }

  // On UNCLEAR the complaint stays pending, so the next call asks again
  if (callerPhone && decision !== "UNCLEAR") {
    try {
      await getOrCreateSession(callerPhone);
      await updateSession(callerPhone, {
        currentStep: "VERIFICATION_COMPLETED",
        context: { complaintId },
      });
      await generateSessionSummary(callerPhone);
    } catch (err) {
      console.error("Session update failed:", err.message);
    }
  }

  const replies = {
    CONFIRMED: "Thank you. Your complaint has been closed.",
    REJECTED: "Thank you. Your complaint has been reopened.",
    UNCLEAR: "Sorry, we could not understand. Your complaint is still pending.",
  };
  twiml.say(replies[decision]);
  res.type("text/xml");
  res.send(twiml.toString());
  console.log("========== VERIFY END ==========");
});

export default router;