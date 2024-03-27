import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KabiPioneersCampaignComponent } from './kabi-pioneers-campaign.component';

describe('KabiPioneersCampaignComponent', () => {
	let component: KabiPioneersCampaignComponent;
	let fixture: ComponentFixture<KabiPioneersCampaignComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [KabiPioneersCampaignComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(KabiPioneersCampaignComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
