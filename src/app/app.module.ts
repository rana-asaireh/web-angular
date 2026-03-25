import { registerLocaleData } from '@angular/common';
import { HttpClient, HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import ar from '@angular/common/locales/ar';
import en from '@angular/common/locales/en';
import { APP_INITIALIZER, ErrorHandler, NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { MissingTranslationHandler, TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LayoutModule } from './layout/layout.module';
import { AuthInterceptor } from '@shared/interceptors/auth.interceptor';
import { CreateTranslateLoader } from '@shared/services/translations/create-translate-loader.service';
import { SharedModule } from '@shared/shared.module';
import { LoadingBarHttpClientModule } from '@ngx-loading-bar/http-client';
import { LoadingBarRouterModule } from '@ngx-loading-bar/router';
import { LOADING_BAR_CONFIG } from '@ngx-loading-bar/core';
import { ErrorsInterceptor } from '@shared/interceptors/errors.interceptor';
import { CustomMissingTranslationHandler } from '@shared/services/translations/missing-translation-handler.service';
import { DefaultParamsInterceptor } from '@shared/interceptors/default-params.interceptor';
import { GlobalErrorHandlerService } from '@shared/services/error-handler/global-error-handler.service';
import { environment } from 'src/environments/environment';
import { GoogleTagManagerModule } from 'angular-google-tag-manager';
import { CachingInterceptor } from '@shared/interceptors/caching.interceptor';
import { IconsModule } from './tabler-icons.module';
import { hyperdxInitializer } from './hyperdx-initializer';

registerLocaleData(ar);
registerLocaleData(en);

const interceptors = [
	{ provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
	{ provide: HTTP_INTERCEPTORS, useClass: ErrorsInterceptor, multi: true },
	{ provide: HTTP_INTERCEPTORS, useClass: DefaultParamsInterceptor, multi: true },
	{ provide: HTTP_INTERCEPTORS, useClass: CachingInterceptor, multi: true },
];

@NgModule({
	declarations: [AppComponent],
	imports: [
		BrowserModule.withServerTransition({ appId: 'serverApp' }),
		BrowserAnimationsModule,
		NgbModule,
		HttpClientModule,
		ReactiveFormsModule,
		AppRoutingModule,
		LayoutModule,
		SharedModule,
		LoadingBarHttpClientModule,
		LoadingBarRouterModule,
		TranslateModule.forRoot({
			loader: {
				provide: TranslateLoader,
				useFactory: CreateTranslateLoader.createTranslateLoader,
				deps: [HttpClient],
			},
			missingTranslationHandler: {
				provide: MissingTranslationHandler,
				useClass: CustomMissingTranslationHandler,
			},
			defaultLanguage: 'en',
		}),
		GoogleTagManagerModule.forRoot({
			id: environment.googleTagManagerId,
		}),
		IconsModule,
	],
	providers: [
		{ provide: APP_INITIALIZER, useFactory: hyperdxInitializer, multi: true },
		{ provide: LOADING_BAR_CONFIG, useValue: { latencyThreshold: 100 } },
		{ provide: ErrorHandler, useClass: GlobalErrorHandlerService },
		...interceptors,
	],
	bootstrap: [AppComponent],
})
export class AppModule {}
