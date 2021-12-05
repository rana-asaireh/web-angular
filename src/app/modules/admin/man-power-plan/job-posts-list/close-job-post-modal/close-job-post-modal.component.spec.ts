import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CloseJobPostModalComponent } from './close-job-post-modal.component';

describe('CloseJobPostModalComponent', () => {
	let component: CloseJobPostModalComponent;
	let fixture: ComponentFixture<CloseJobPostModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CloseJobPostModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CloseJobPostModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
