import { createDesign } from "@/domain/create-design"
import { testCatalog } from "@/domain/test-catalog"
import { describeDesignRepository } from "@/storage/design-repository-suite"
import { createMemoryDesignRepository } from "./memory-design-repository"

describeDesignRepository(
  "The repository in memory",
  createDesign(testCatalog, "nova", "Test"),
  () => {
    const records = new Map()
    return () => createMemoryDesignRepository(records)
  }
)
