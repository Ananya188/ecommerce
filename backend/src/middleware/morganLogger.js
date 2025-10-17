import logger from "../config/logger.js";
import morgan from "morgan"


const stream = {
    write: (message) => logger.info(message.trim()),
}

// Avoid logging passwords
morgan.token("body",(req)=>{
    if(req.method === "POST" || req.method === "PUT"){
        const body = {...req.body};
        if(body.password) body.password = "***";
        return JSON.stringify(body);
    }
    return ""
});
// Define log format for request
const morganFormat = ":method :url :status :res[content-length] - :response-time ms :body";

// Setup Morgan middleware (use Winston stream)
const morganLogger = morgan(morganFormat, {
    stream
})

export default morganLogger;