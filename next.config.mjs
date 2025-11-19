import nextra from "nextra";

const withNextra = nextra({
  latex: true,
});

export default withNextra({
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  experimental: {
    nodeMiddleware: true,
  },
});
