// Function to calculate dashboard statistics
export const useDashboardStats = (orders) => {
    // Ensure orders is not null or undefined
    if (!orders || !Array.isArray(orders)) return {};

    // Add status field to orders query
    const pendingOrders = orders.filter(order => order.status === 'pending');

    // Use UTC dates consistently to avoid timezone issues
    const now = new Date();
    const startOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const endOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));

    // Calculate metrics based on orders within the UTC date range
    const totalOrders = orders.length;
    const completedOrders = orders.filter(order => order.date >= startOfDay && order.date < endOfDay && order.status === 'completed').length;
    const canceledOrders = orders.filter(order => order.status === 'canceled').length;

    return {
        totalOrders,
        pendingOrders: pendingOrders.length,
        completedOrders,
        canceledOrders,
        // Additional metrics or calculations can be added here
    };
};