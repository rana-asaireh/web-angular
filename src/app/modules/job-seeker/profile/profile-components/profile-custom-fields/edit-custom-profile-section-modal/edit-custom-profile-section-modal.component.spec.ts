import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditCustomProfileSectionModalComponent } from './edit-custom-profile-section-modal.component';

describe('EditCustomProfileSectionModalComponent', () => {
	let component: EditCustomProfileSectionModalComponent;
	let fixture: ComponentFixture<EditCustomProfileSectionModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EditCustomProfileSectionModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EditCustomProfileSectionModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
