package loop;
import java.sql.*;

class ExpenseDAO {

    public void insertExpense(Expense e) {

        try {
            Connection conn = DBConnection.getConnection();

            String query = "INSERT INTO expenses(amount, category, note, date) VALUES (?, ?, ?, ?)";
            PreparedStatement ps = conn.prepareStatement(query);

            ps.setDouble(1, e.getAmount());
            ps.setString(2, e.category);
            ps.setString(3, e.note);
            ps.setDate(4, Date.valueOf(e.getDate()));

            ps.executeUpdate();
            conn.close();

        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }
}
