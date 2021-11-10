import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormBuilderInputConfigModalComponent } from './form-builder-input-config-modal.component';

describe('FormBuilderInputConfigModalComponent', () => {
	let component: FormBuilderInputConfigModalComponent;
	let fixture: ComponentFixture<FormBuilderInputConfigModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FormBuilderInputConfigModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FormBuilderInputConfigModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
