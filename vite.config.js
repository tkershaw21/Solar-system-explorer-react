import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "firebase", test: /node_modules\/(?:@firebase|firebase)\// },
            { name: "react", test: /node_modules\/(?:react|react-dom|react-router|react-router-dom|scheduler)\// },
          ],
        },
      },
    },
  },
});
