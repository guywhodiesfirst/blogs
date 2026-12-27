using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace InteractionService.Migrations
{
    /// <inheritdoc />
    public partial class AddKnownBlogs : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "KnownBlogs",
                columns: table => new
                {
                    BlogId = table.Column<string>(type: "text", nullable: false),
                    IsDeleted = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_KnownBlogs", x => x.BlogId);
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "KnownBlogs");
        }
    }
}
