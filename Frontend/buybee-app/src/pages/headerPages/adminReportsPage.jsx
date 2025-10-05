import { useEffect, useState } from "react";
import axios from "axios";
import "./adminReportsPage.css";

export default function AdminReportsPage() {
  const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [declineReason, setDeclineReason] = useState("");
  const [modalType, setModalType] = useState(null); // 'accept' ili 'decline'

  useEffect(() => {
    if (!loggedUser || loggedUser.role !== "Admin") {
      alert("Access denied. Admins only.");
      return;
    }

    axios
      .get("http://localhost:5000/reports", {
        headers: { "user-id": loggedUser.id },
      })
      .then((res) => {
        setReports(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading reports:", err);
        setLoading(false);
      });
  }, [loggedUser]);

  const handleAcceptReport = async () => {
    if (!selectedReport) return;

    try {
      await axios.post(
        `http://localhost:5000/reports/${selectedReport.id}/accept`,
        {},
        { headers: { "user-id": loggedUser.id } }
      );

      alert("Report accepted. User blocked and products deleted.");
      
      setReports((prev) =>
        prev.map((r) =>
          r.id === selectedReport.id ? { ...r, status: "Accepted" } : r
        )
      );

      setSelectedReport(null);
      setModalType(null);
    } catch (err) {
      console.error("Error accepting report:", err);
      alert("Failed to accept report.");
    }
  };

  const handleDeclineReport = async () => {
    if (!selectedReport || !declineReason.trim()) {
      alert("Please enter a reason for declining.");
      return;
    }

    try {
      await axios.post(
        `http://localhost:5000/reports/${selectedReport.id}/decline`,
        { declineReason },
        { headers: { "user-id": loggedUser.id } }
      );

      alert("Report declined. Email sent to reporter.");
      
      setReports((prev) =>
        prev.map((r) =>
          r.id === selectedReport.id
            ? { ...r, status: "Declined", declineReason }
            : r
        )
      );

      setSelectedReport(null);
      setDeclineReason("");
      setModalType(null);
    } catch (err) {
      console.error("Error declining report:", err);
      alert("Failed to decline report.");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending":
        return "#f39c12";
      case "Accepted":
        return "#27ae60";
      case "Declined":
        return "#e74c3c";
      default:
        return "#95a5a6";
    }
  };

  if (loading) return <p>Loading reports...</p>;

  return (
    <div className="admin-reports">
      <h1>Admin - Manage Reports</h1>

      {reports.length === 0 ? (
        <p>No reports found.</p>
      ) : (
        <div className="reports-grid">
          {reports.map((report) => (
            <div key={report.id} className="report-card">
              <div className="report-header">
                <span
                  className="report-status"
                  style={{ backgroundColor: getStatusColor(report.status) }}
                >
                  {report.status}
                </span>
                <span className="report-date">{report.date}</span>
              </div>

              <div className="report-body">
                <p>
                  <strong>Reporter:</strong> {report.reportingUser.username} (
                  {report.reportingUser.role})
                </p>
                <p>
                  <strong>Reported:</strong> {report.reportedUser.username} (
                  {report.reportedUser.role})
                </p>
                <p>
                  <strong>Reason:</strong> {report.reason}
                </p>
                {report.declineReason && (
                  <p>
                    <strong>Decline Reason:</strong> {report.declineReason}
                  </p>
                )}
              </div>

              {report.status === "Pending" && (
                <div className="report-actions">
                  <button
                    className="accept-btn"
                    onClick={() => {
                      setSelectedReport(report);
                      setModalType("accept");
                    }}
                  >
                    Accept
                  </button>
                  <button
                    className="decline-btn"
                    onClick={() => {
                      setSelectedReport(report);
                      setModalType("decline");
                    }}
                  >
                    Decline
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal za potvrdu prihvatanja */}
      {modalType === "accept" && selectedReport && (
        <div className="modal">
          <div className="modal-content">
            <h2>Accept Report</h2>
            <p>
              Are you sure you want to accept this report against{" "}
              <strong>{selectedReport.reportedUser.username}</strong>?
            </p>
            <p className="warning">
              This will:
              <br />
              - Block the user
              <br />
              - Delete all their products
              <br />- Send notification emails
            </p>
            <div className="modal-buttons">
              <button onClick={handleAcceptReport} className="confirm-btn">
                Confirm
              </button>
              <button
                onClick={() => {
                  setSelectedReport(null);
                  setModalType(null);
                }}
                className="cancel-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal za unos razloga odbijanja */}
      {modalType === "decline" && selectedReport && (
        <div className="modal">
          <div className="modal-content">
            <h2>Decline Report</h2>
            <p>
              Enter reason for declining the report against{" "}
              <strong>{selectedReport.reportedUser.username}</strong>:
            </p>
            <textarea
              placeholder="Enter decline reason..."
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              className="decline-textarea"
              rows="5"
            />
            <div className="modal-buttons">
              <button onClick={handleDeclineReport} className="confirm-btn">
                Decline Report
              </button>
              <button
                onClick={() => {
                  setSelectedReport(null);
                  setDeclineReason("");
                  setModalType(null);
                }}
                className="cancel-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}