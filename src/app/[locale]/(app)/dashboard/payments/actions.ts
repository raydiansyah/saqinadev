"use server";

import { revalidatePath } from "next/cache";
import { runAction } from "@/lib/actions";
import { requireActor } from "@/lib/auth/server";
import { issueMissingReceiptsForOrg } from "@/lib/billing/receipts";

/** Every confirmed payment of the organization without a receipt gets one, in one step. */
export async function issueAllMissingReceiptsAction() {
  return runAction("receipt.issue_missing_org", {}, async () => {
    const result = await issueMissingReceiptsForOrg(await requireActor());
    revalidatePath("/[locale]/dashboard", "layout");
    revalidatePath("/[locale]/project/[slug]", "layout");
    return result;
  });
}
