/**
 * Fungsi pembantu untuk Portal
 */

export function parseCluster(clusterValue) {
  const result = { clusterName: "", block: "" };
  if (!clusterValue) return result;
  const match = clusterValue.match(/^(.+?)(?:\s*\((.+)\))?$/);
  if (match) {
    result.clusterName = match[1].trim();
    result.block = match[2] ? match[2].trim() : "";
  }
  return result;
}

export function formatHouseAddress(clusterValue, houseNumber) {
  const { clusterName, block } = parseCluster(clusterValue);
  const formattedBlock = block ? ` (${block})` : "";
  return `CitraIndah City, Bukit ${clusterName || "N/A"}${formattedBlock} No. ${houseNumber || "N/A"}, Jonggol, Jawa Barat, 16830`;
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function showNotification(message) {
  const notification = document.createElement("div");
  notification.style.cssText = `
        position: fixed; top: 20px; right: 20px; background: #2ecc71; color: white;
        padding: 15px 25px; border-radius: 8px; box-shadow: 0 8px 20px rgba(0,0,0,0.2);
        font-weight: 500; z-index: 9999; animation: slideInRight 0.4s ease;
    `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = "slideOutRight 0.4s ease";
    setTimeout(() => notification.remove(), 400);
  }, 3000);
}

export function setupNotificationAnimations() {
  if (document.getElementById("notif-styles")) return;
  const style = document.createElement("style");
  style.id = "notif-styles";
  style.textContent = `
        @keyframes slideInRight { from { opacity: 0; transform: translateX(30px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes slideOutRight { from { opacity: 1; transform: translateX(0); } to { opacity: 0; transform: translateX(30px); } }
    `;
  document.head.appendChild(style);
}
