import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { FileLogger } from './func/log';
async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: new FileLogger(), 
  });
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
