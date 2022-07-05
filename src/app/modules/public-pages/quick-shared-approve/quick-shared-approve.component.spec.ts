import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuickSharedApproveComponent } from './quick-shared-approve.component';

describe('QuickSharedApproveComponent', () => {
	let component: QuickSharedApproveComponent;
	let fixture: ComponentFixture<QuickSharedApproveComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [QuickSharedApproveComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(QuickSharedApproveComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
