import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShareJobWithProviderResponseModalComponent } from './share-job-with-provider-response-modal.component';

describe('ShareJobWithProviderResponseModalComponent', () => {
	let component: ShareJobWithProviderResponseModalComponent;
	let fixture: ComponentFixture<ShareJobWithProviderResponseModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ShareJobWithProviderResponseModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ShareJobWithProviderResponseModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
