import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChecklistWithUploadFormComponent } from './checklist-with-upload-action-form.component';

describe('ChecklistWithUploadFormComponent', () => {
	let component: ChecklistWithUploadFormComponent;
	let fixture: ComponentFixture<ChecklistWithUploadFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ChecklistWithUploadFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ChecklistWithUploadFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
