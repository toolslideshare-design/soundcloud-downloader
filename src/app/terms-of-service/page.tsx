import { createLegalPageRoute } from "@/lib/legal-page-route";

const { generateMetadata, Page } = createLegalPageRoute("terms");

export { generateMetadata };
export default Page;
