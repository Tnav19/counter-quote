using CounterQuote.Api.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace CounterQuote.Api.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261128000000_AddDesign")]
public class AddDesign : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder) =>
        migrationBuilder.AddColumn<string>("DesignJson", "Jobs", "TEXT", nullable: true);

    protected override void Down(MigrationBuilder migrationBuilder) =>
        migrationBuilder.DropColumn("DesignJson", "Jobs");
}