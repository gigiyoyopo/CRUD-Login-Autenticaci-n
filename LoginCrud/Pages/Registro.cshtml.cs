using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using MySql.Data.MySqlClient;

public class RegistroModel : PageModel
{
    private readonly IConfiguration _config;

    public RegistroModel(IConfiguration config)
    {
        _config = config;
    }

    public IActionResult OnPost(string nombre, string usuario, string password)
    {
        string connStr = _config.GetConnectionString("MySQL");

        using var conn = new MySqlConnection(connStr);
        conn.Open();

        string query = "INSERT INTO usuarios_login(nombre_completo,usuario,password) VALUES(@n,@u,@p)";

        using var cmd = new MySqlCommand(query, conn);
        cmd.Parameters.AddWithValue("@n", nombre.ToUpper());
        cmd.Parameters.AddWithValue("@u", usuario);
        cmd.Parameters.AddWithValue("@p", password);

        cmd.ExecuteNonQuery();

        return Redirect("/Login");
    }
}