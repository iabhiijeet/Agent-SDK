import { Agent, AgentBuilder } from "./app/agent.js";
import axios from "axios";
const weatherTool = {
    name: "getWeatherData",
    description: "Fetch the current weather report for a given city.",
    doc: "fetchWeatherReport(cityName:string):WeatherReport",
    async executor(cityName) {
        const url = `https://wttr.in/${cityName.toLowerCase()}?format=%C+%t`;
        const res = await axios.get(url, { responseType: 'text' });
        return JSON.stringify({ cityName, weather: res.data });
    }
};
async function init() {
    const agent = Agent.builder()
        .setInstructions("You are an math agent expert in math.")
        .tool(weatherTool)
        .build();
    const result = await agent.run("tell me weather difference of noida and delhi`");
    console.log(result);
}
init();
//# sourceMappingURL=index.js.map