import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShareWithJobProvidersModalComponent } from './share-with-job-providers-modal.component';

describe('ShareWithJobProvidersModalComponent', () => {
	let component: ShareWithJobProvidersModalComponent;
	let fixture: ComponentFixture<ShareWithJobProvidersModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ShareWithJobProvidersModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ShareWithJobProvidersModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
