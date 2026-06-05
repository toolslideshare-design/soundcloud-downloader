import { createLegalPageRoute } from "@/lib/legal-page-route";

const { generateMetadata, Page } = createLegalPageRoute("dmca");

export { generateMetadata };
export default Page;
