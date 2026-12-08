import { ApiProperty } from "@nestjs/swagger";

/**
 * Información pública del negocio (HU-01). Los campos opcionales llegan como
 * `null` cuando no están registrados, para que la landing los oculte.
 */
export class BusinessDto {
  @ApiProperty({ example: "Nativa 360" })
  nombre!: string;

  @ApiProperty({ type: String, nullable: true, example: "Productos naturales y suplementos." })
  descripcion!: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    example: "50 m este de la Municipalidad de Pérez Zeledón",
  })
  direccion!: string | null;

  @ApiProperty({ type: String, nullable: true, example: "2771-0000" })
  telefono!: string | null;

  @ApiProperty({ type: String, nullable: true, example: "8888-0000" })
  whatsapp!: string | null;

  @ApiProperty({ type: String, nullable: true, example: "info@nativa360.example" })
  correo!: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    example: "Lunes a viernes de 8:00 a. m. a 6:00 p. m.",
  })
  horario!: string | null;

  @ApiProperty({ type: String, nullable: true, example: "https://www.instagram.com/nativa360" })
  instagram_url!: string | null;

  @ApiProperty({ type: String, nullable: true, example: null })
  facebook_url!: string | null;
}
