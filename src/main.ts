import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { getProtoPath } from 'jwat-protobuf';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.GRPC,
      options: {
        package: 'auth',
        protoPath: getProtoPath('AUTH'),
        url: `localhost:${process.env.PORT}`,
      },
    },
  );

  await app.listen();
}
bootstrap();
