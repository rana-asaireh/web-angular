import { CommonModule } from '@angular/common';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbActiveModal, NgbAlert, NgbDatepickerModule, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslateModule } from '@ngx-translate/core';
import { FilePickerModule } from 'ngx-awesome-uploader';
import { DndModule } from 'ngx-drag-drop';
import { NgxIntlTelInputModule } from 'ngx-intl-tel-input';
import { AlertComponent } from './components/alert/alert.component';
import { FooterComponent } from './components/footer/footer.component';
import {
	ButtonComponent,
	CheckboxComponent,
	CounterComponent,
	DatepickerComponent,
	DropdownComponent,
	FileUploadComponent,
	FormInputComponent,
	RadioComponent,
	TextareaComponent,
	TextBoxComponent,
} from './components/form-inputs';
import { PhoneInputComponent } from './components/form-inputs/components/phone-input';
import { HeaderComponent } from './components/header/header.component';
import { LeftNavChildComponent } from './components/left-nav/left-nav-child/left-nav-child.component';
import { LeftNavComponent } from './components/left-nav/left-nav.component';
import { LettersSelectorComponent } from './components/letters-selector/letters-selector.component';
import { ListCardComponent } from './components/list-card/list-card.component';
import { LogoComponent } from './components/logo/logo.component';
import { ModalComponent } from './components/modal/modal.component';
import { PaginationComponent } from './components/pagination/pagination.component';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { BtnSpinnerComponent } from './components/spinners/btn-spinner/btn-spinner.component';
import { SpinnerComponent } from './components/spinners/spinner/spinner.component';
import { ToastsContainerComponent } from './components/toast/toast.component';
import { UserCardComponent } from './components/user-card/user-card.component';
import { AuthInterceptor } from './interceptors/auth-interceptor';
import { ArrowStepperComponent } from './components/arrow-stepper/arrow-stepper.component';
import { FullNamePipe } from './pipes/full-name.pipe';
import { BoxCardComponent } from './components/box-card/box-card.component';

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
	ToastsContainerComponent,
	ArrowStepperComponent
];

@NgModule({
	declarations: [
		components,
		BoxCardComponent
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
    exports: [...components, HeaderComponent, TranslateModule, BoxCardComponent],
})
export class SharedModule {}
