import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MatchDocument = HydratedDocument<Match>;

@Schema({ collection: 'Matches', timestamps: false })
export class Match {
  @Prop({
    type: {
      id: { type: Types.ObjectId, required: true },
      nombreEvento: { type: String, required: true },
    },
    required: true,
    _id: false,
  })
  session: {
    id: Types.ObjectId;
    nombreEvento: string;
  };

  @Prop({
    type: {
      nombre: { type: String, required: true },
      apellido: { type: String, required: true },
      telefono: { type: String, required: true },
      correo: { type: String, required: true },
      ciudad: { type: String, required: true },
    },
    required: true,
    _id: false,
  })
  jugador: {
    nombre: string;
    apellido: string;
    telefono: string;
    correo: string;
    ciudad: string;
  };

  @Prop({
    type: {
      respuestasCorrectas: { type: Number, required: true, min: 0, max: 5 },
      tiempoJuego: { type: Number, required: true, min: 0 },
      ganoPremio1: { type: Boolean, required: true },
      ganoPremio2: { type: Boolean, required: true },
    },
    required: true,
    _id: false,
  })
  juego: {
    respuestasCorrectas: number;
    tiempoJuego: number;
    ganoPremio1: boolean;
    ganoPremio2: boolean;
  };

  @Prop({ type: Date, default: () => new Date() })
  createdAt: Date;
}

export const MatchSchema = SchemaFactory.createForClass(Match);
