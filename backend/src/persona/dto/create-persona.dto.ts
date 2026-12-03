import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Ma
  nombres: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  apellidos: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  identificacion: string;

  @IsEmail()
  @MaxLength(150)
  correo: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefono?: string;
}
