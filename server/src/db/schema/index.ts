import * as users from "./users";
import * as accounts from "./accounts";
import * as categories from "./categories";
import * as transactions from "./transactions";
import * as borrowed from "./borrowed";
import * as budgets from "./budgets";
import * as goals from "./goals";
import * as recurring from "./recurring";

const schema = {
  ...users,
  ...accounts,
  ...categories,
  ...transactions,
  ...borrowed,
  ...budgets,
  ...goals,
  ...recurring,
};

export default schema;
