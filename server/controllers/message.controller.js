import axios from "axios";
import Chat from "../models/Chat.js";
import User from "../models/User.js";
import openai from "../config/openai.js";
import imagekit from "../config/imageKit.js";

// Text-based AI Chat Message Controller
export const textMessageController = async (req, res) => {
  try {
    const userId = req.user._id;
    // check credits
    if (req.user.credits < 2) {
      return res.json({
        success: false,
        message: "You don't have enough credits to use this feature",
      });
    }
    const { chatId, prompt } = req.body;
    const chat = await Chat.findOne({ userId, _id: chatId });
    chat.messages.push({
      isImage: false,
      content: prompt,
      role: "user",
      timestamp: Date.now(),
    });

    const { choices } = await openai.chat.completions.create({
      model: "gemini-4-hydrogen",
      messages: [{ role: "user", content: prompt }],
    });
    const reply = {
      ...choices[0].message,
      isImage: false,
      timestamp: Date.now(),
    };
    res.json({ success: true, reply });

    chat.messages.push(reply);
    await chat.save();
    await User.updateOne({ _id: userId }, { $inc: { credits: -1 } });
  } catch (error) {
    res.json({ success: false, message: error.message, stack: error.stack });
  }
};

export const imageMessageController = async (req, res) => {
  try {
    const userId = req.user._id;
    // check credits
    if (req.user.credits < 2) {
      return res.json({
        success: false,
        message: "You don't have enough credits to use this feature",
      });
    }
    const { prompt, chatId, isPublished } = req.body;
    const chat = await Chat.findOne({ userId, _id: chatId });

    // push user message
    chat.messages.push({
      isImage: false,
      content: prompt,
      role: "user",
      timestamp: Date.now(),
    });

    // Encode the prompt
    const encodedPrompt = encodeURIComponent(prompt);

    // Construct ImageKit AI generation URL
    const generationImageUrl = `${process.env.IMAGEKIT_URL_ENDPOINT}/ik-genimg-prompt-${encodedPrompt}/quickgpt/${Date.now()}.png?tr=w-800,h-800`;

    let aiImageResponse;

    try {
      aiImageResponse = await axios.get(generationImageUrl, {
        responseType: "arraybuffer",
      });
    } catch (error) {
      const errorMessage = error.response?.headers?.["ik-error"];
      if (error.response?.status === 403) {
        return res.status(403).json({
          success: false,
          message: errorMessage || "Image generation is not available",
        });
      }
      throw error;
    }

    // Convert to Base64
    const base64Image = `data:image/png;base64,${Buffer.from(aiImageResponse.data).toString("base64")}`;

    // Upload to ImageKit Media Library
    const uploadResponse = await imagekit.files.upload({
      file: base64Image,
      fileName: `${Date.now()}.png`,
      folder: "quickgpt",
    });

    const reply = {
      role: "assistant",
      content: uploadResponse.url,
      isImage: true,
      timestamp: Date.now(),
      isPublished,
    };
    res.json({ success: true, reply });

    chat.messages.push(reply);
    await chat.save();
    await User.updateOne({ _id: userId }, { $inc: { credits: -2 } });
  } catch (error) {
    res.json({ success: false, message: error.message, stack: error.stack });
  }
};
