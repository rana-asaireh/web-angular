import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChecklistWithUploadModalComponent } from './checklist-with-upload-action-modal.component';

describe('ChecklistWithUploadModalComponent', () => {
	let component: ChecklistWithUploadModalComponent;
	let fixture: ComponentFixture<ChecklistWithUploadModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ChecklistWithUploadModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ChecklistWithUploadModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
