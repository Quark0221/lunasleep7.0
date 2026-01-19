
import { GoogleGenAI } from "@google/genai";

// 懒加载函数：确保在调用时才初始化，避免顶层作用域执行时环境变量还没准备好
const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing from process.env.API_KEY");
  }
  return new GoogleGenAI({ apiKey });
};

export const getBedtimeStory = async (theme: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `编写一个舒缓的、约300字的睡前故事，重点是放松和宁静。主题：${theme}。以建议做三次深呼吸结束故事。请用中文书写。`,
    config: {
      temperature: 0.8,
    }
  });
  return response.text;
};

export const transcribeSleepTalk = async (base64Audio: string, mimeType: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Audio
          }
        },
        { text: "转录这段音频中的梦话。只关注说话的内容。如果只是噪音或沉默，请回答“未检测到清晰语音”。输出要简洁直接。请用中文转录。" }
      ]
    }
  });
  return response.text;
};

export const reconstructDream = async (description: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { text: `根据这段梦话描述，创作一幅梦幻的插画： "${description}"。艺术风格柔和，深蓝色系。` }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};
