using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using MySql.Data.MySqlClient;

public class LoginModel : PageModel
{
    private readonly IConfiguration _config;

    public string Error { get; set; }

    public LoginModel(IConfiguration config)
    {
        _config = config;
    }

    public IActionResult OnPost(string usuario, string password)
    {
        string connStr = _config.GetConnectionString("MySQL");

        using var conn = new MySqlConnection(connStr);
        conn.Open();

        string query = "SELECT * FROM usuarios_login WHERE usuario=@u AND password=@p";

        using var cmd = new MySqlCommand(query, conn);
        cmd.Parameters.AddWithValue("@u", usuario);
        cmd.Parameters.AddWithValue("@p", password);

        var reader = cmd.ExecuteReader();

        if (reader.Read())
        {
            HttpContext.Session.SetString("usuario", usuario);

            return Redirect("http://localhost/gigicrudapi/index.html");
        }

        Error = "Usuario o contraseña incorrectos";
        return Page();
    }
}