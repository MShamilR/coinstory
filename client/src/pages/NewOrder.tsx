import { OrderForm } from "@/components/OrderForm";
import { useNavigate } from "react-router-dom";

export default function NewOrder() {
  const navigate = useNavigate();

  const handleSuccess = () => {
    navigate("/orders");
  };

  return <OrderForm onSuccess={handleSuccess} />;
}
