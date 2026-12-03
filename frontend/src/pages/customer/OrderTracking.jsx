import React from "react";
import { useParams } from "react-router-dom";
import PaymentSection from "../../components/PaymentSection.jsx";

export default function OrderTracking() {
  const { id } = useParams();
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Order #{id}</h1>
          <p className="muted">Payment details for your order</p>
        </div>
      </div>
      <PaymentSection orderId={id} />
    </div>
  );
}
