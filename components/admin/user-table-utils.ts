export type LastCardViewSource = {
  cardViews: Array<{
    viewedAt: Date;
  }>;
};

export function getLastCardViewLabel(user: LastCardViewSource) {
  return user.cardViews[0]?.viewedAt.toLocaleString() || "-";
}
