import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, Reflector } from '@nestjs/core'
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm'
import { AppController } from 'src/controller/main.controller'
import { AssetController } from 'src/controller/asset.controller'
import { AuthController } from 'src/controller/auth.controller'
import { ManagerController } from 'src/controller/manager.controller'
import { GlobalExceptionFilter } from 'src/exception-filter/global.exception-filter'
import { AuthGuard } from 'src/guard/auth.guard'
import { ResponseInterceptor } from 'src/interceptor/response.interceptor'
import { typeOrmConfig } from 'src/resource/config/typeorm.config'
import { Asset } from 'src/resource/database/entity/asset.entity'
import { Manager } from 'src/resource/database/entity/manager.entity'
import { AssetService } from 'src/service/asset.service'
import { AuthService } from 'src/service/auth.service'
import { DatabaseBootstrapService } from 'src/service/database-bootstrap.service'
import { ManagerService } from 'src/service/manager.service'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot(typeOrmConfig as TypeOrmModuleOptions),
    TypeOrmModule.forFeature([Manager, Asset])
  ],
  controllers: [AppController, AuthController, ManagerController, AssetController],
  providers: [
    AuthService,
    AssetService,
    ManagerService,
    DatabaseBootstrapService,
    Reflector,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
    { provide: APP_FILTER, useClass: GlobalExceptionFilter }
  ]
})
export class AppModule implements NestModule {
  configure(_consumer: MiddlewareConsumer) {}
}
