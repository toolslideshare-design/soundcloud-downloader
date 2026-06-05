import { createLegalPageRoute } from "@/lib/legal-page-route";

const { generateMetadata, Page } = createLegalPageRoute("about");

export { generateMetadata };
export default Page;
