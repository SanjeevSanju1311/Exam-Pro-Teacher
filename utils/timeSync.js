let timeOffset = 0;
let isInitialized = false;

export const initStandardTime = async () => {
  if (isInitialized) return;
  try {
    const start = Date.now();
    const res = await fetch('https://worldtimeapi.org/api/timezone/Etc/UTC');
    const data = await res.json();
    const end = Date.now();
    const latency = (end - start) / 2;
    const serverTime = new Date(data.utc_datetime).getTime();
    timeOffset = serverTime - (end - latency);
    isInitialized = true;
    console.log("Standard time initialized. Offset:", timeOffset, "ms");
  } catch (error) {
    console.error("Failed to fetch standard time. Using local time.", error);
    timeOffset = 0;
    isInitialized = true;
  }
};

export const getStandardTime = () => {
  return Date.now() + timeOffset;
};

export const getStandardDate = () => {
  return new Date(getStandardTime());
};
