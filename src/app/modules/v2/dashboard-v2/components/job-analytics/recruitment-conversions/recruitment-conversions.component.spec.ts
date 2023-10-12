import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecruitmentConversionsComponent } from './recruitment-conversions.component';

describe('RecruitmentConversionsComponent', () => {
	let component: RecruitmentConversionsComponent;
	let fixture: ComponentFixture<RecruitmentConversionsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RecruitmentConversionsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RecruitmentConversionsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
