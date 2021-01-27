import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbActiveModal, NgbAlert, NgbDatepickerModule, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { FilePickerModule } from 'ngx-awesome-uploader';
import { BtnSpinnerComponent } from './components/spinners/btn-spinner/btn-spinner.component';
import {
	TextareaComponent,
	TextBoxComponent,
	DropdownComponent,
	RadioComponent,
	CheckboxComponent,
	DatepickerComponent,
	ButtonComponent,
	FormInputComponent,
	FileUploadComponent,
	CounterComponent
} from './components/form-inputs';

import { FooterComponent } from './components/footer/footer.component';
import { HeaderComponent } from './components/header/header.component';
import { TranslateModule } from '@ngx-translate/core';
import { HttpClient, HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ModalComponent } from './components/modal/modal.component';
import { AlertComponent } from './components/alert/alert.component';
import { SpinnerComponent } from './components/spinners/spinner/spinner.component';
import { UserCardComponent } from './components/user-card/user-card.component';
import { FullNamePipe } from './pipes/full-name.pipe';
import { LeftNavComponent } from './components/left-nav/left-nav.component';
import { RouterModule } from '@angular/router';
import { LeftNavChildComponent } from './components/left-nav/left-nav-child/left-nav-child.component';
import { PaginationComponent } from './components/pagination/pagination.component';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { NgxIntlTelInputModule } from 'ngx-intl-tel-input';
import { PhoneInputComponent } from './components/form-inputs/components/phone-input';
import { ListCardComponent } from './components/list-card/list-card.component';
import { LogoComponent } from './components/logo/logo.component';
import { DndModule } from 'ngx-drag-drop';
import { AuthInterceptor } from './interceptors/auth-interceptor';
import { LettersSelectorComponent } from './components/letters-selector/letters-selector.component';

const components = [
	TextBoxComponent,
	DropdownComponent,
	RadioComponent,
	CheckboxComponent,
	TextareaComponent,
	DatepickerComponent,
	ButtonComponent,
	FormInputComponent,
	BtnSpinnerComponent,
	HeaderComponent,
	LogoComponent,
	ModalComponent,
	AlertComponent,
	SpinnerComponent,
	UserCardComponent,
	FooterComponent,
	FullNamePipe,
	LeftNavComponent,
	FileUploadComponent,
	CounterComponent,
	LeftNavChildComponent,
	PaginationComponent,
	SearchBarComponent,
	PhoneInputComponent,
	ListCardComponent,
	LettersSelectorComponent,
];

@NgModule({
	declarations: [
		components,
	],
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		NgbDatepickerModule,
		NgSelectModule,
		HttpClientModule,
		TranslateModule,
		NgbModule,
		FilePickerModule,
		NgxIntlTelInputModule,
		RouterModule,
		DndModule,
	],
	providers: [NgbActiveModal, NgbAlert, { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }],
	exports: [...components, HeaderComponent, TranslateModule],
})
export class SharedModule {}
