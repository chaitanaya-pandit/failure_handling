import http from "k6/http";

export const options = {
  vus: 10,
  duration: "15s"
};

export default function () {
  http.get("http://localhost:3000/debug/slow-query");
}