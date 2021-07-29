import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CopyJobPostModalComponent } from './copy-job-post-modal.component';

describe('CopyJobPostModalComponent', () => {
	let component: CopyJobPostModalComponent;
	let fixture: ComponentFixture<CopyJobPostModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CopyJobPostModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CopyJobPostModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
