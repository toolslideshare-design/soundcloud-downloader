import { createLegalPageRoute } from "@/lib/legal-page-route";

const { generateMetadata, Page } = createLegalPageRoute("privacy");

export { generateMetadata };
export default Page;
