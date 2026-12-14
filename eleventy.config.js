import path from "node:path";
import * as sass from "sass";
import Image from "@11ty/eleventy-img";

const output = "public";

export default function (eleventyConfig) {
  // Sass: compile src/**/*.scss straight into the output (partials starting with "_" are skipped).
  eleventyConfig.addTemplateFormats("scss");
  eleventyConfig.addExtension("scss", {
    outputFileExtension: "css",
    useLayouts: false,
    compile(inputContent, inputPath) {
      const { name, dir } = path.parse(inputPath);
      if (name.startsWith("_")) return;
      const result = sass.compileString(inputContent, {
        loadPaths: [dir],
        style: "compressed",
      });
      this.addDependencies(inputPath, result.loadedUrls);
      return () => result.css;
    },
  });

  // Responsive images: AVIF with a JPEG fallback at several widths, hashed filenames, lazy by default.
  eleventyConfig.addShortcode("image", async (src, alt, sizes = "100vw", options = {}) => {
    const metadata = await Image(`./src/photos/${src}`, {
      widths: [480, 800, 1200, 1600],
      formats: ["avif", "jpeg"],
      outputDir: `./${output}/img/`,
      urlPath: "/img/",
    });
    const attributes = { alt, sizes, loading: options.eager ? "eager" : "lazy", decoding: "async" };
    if (options.eager) attributes.fetchpriority = "high";
    return Image.generateHTML(metadata, attributes);
  });

  eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

  // Marks the nav link for the current section.
  eleventyConfig.addFilter("isCurrent", (pageUrl, href) =>
    href === "/" ? pageUrl === "/" : pageUrl.startsWith(href),
  );

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/favicon.ico": "favicon.ico" });
  eleventyConfig.addPassthroughCopy("src/static/js");
  eleventyConfig.addPassthroughCopy({
    "node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2":
      "static/fonts/source-sans-3.woff2",
  });

  return {
    dir: {
      input: "src",
      output,
    },
  };
}
