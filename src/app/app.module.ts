import { registerLocaleData } from '@angular/common';
import { HttpClient, HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import ar from '@angular/common/locales/ar';
import { APP_INITIALIZER, NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { DndModule } from 'ngx-drag-drop';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LayoutModule } from './layout/layout.module';
import { ToastsContainerComponent } from './shared/components/toast/toast.component';
import { AuthInterceptor } from './shared/interceptors/auth-interceptor';
import { AppConfigService } from './shared/services/app-config.service';
import { CreateTranslateLoader } from './shared/services/create-translate-loader.service';
import { SharedModule } from './shared/shared.module';
registerLocaleData(ar);

// load theme on app launch
export function appInit(appConfigService: AppConfigService): any {
	return () => appConfigService.loadTheme();
}

@NgModule({
	declarations: [AppComponent, ToastsContainerComponent],
	imports: [
		HttpClientModule,
		BrowserModule,
		BrowserAnimationsModule,
		NgbModule,
		ReactiveFormsModule,
		AppRoutingModule,
		LayoutModule,
		SharedModule,
		TranslateModule.forRoot({
			loader: {
				provide: TranslateLoader,
				useFactory: CreateTranslateLoader.createTranslateLoader,
				deps: [HttpClient],
			},
			defaultLanguage: 'en',
		}),
		DndModule,
	],
	providers: [
		{ provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
		AppConfigService,
		{
			provide: APP_INITIALIZER,
			useFactory: appInit,
			multi: true,
			deps: [AppConfigService],
		},
	],
	bootstrap: [AppComponent],
})
export class AppModule {
	constructor() {}
}
