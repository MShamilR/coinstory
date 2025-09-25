import * as users from "./users";
import * as orders from "./orders";
import * as orderProducts from "./order-products";
import * as products from "./products";
import * as activityLogs from "./activity-logs";
import * as costs from "./costs";

const schema = {
  ...users,
  ...orders,
  ...orderProducts,
  ...products,
  ...activityLogs,
  ...costs,
};

export default schema;
