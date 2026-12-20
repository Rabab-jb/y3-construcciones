import { app } from "./app";
app.listen(
  Number(process.env.PORT || 4000),
  process.env.HOST || "127.0.0.1",
  () => console.log("Y3 API ready on port " + (process.env.PORT || 4000)),
);
