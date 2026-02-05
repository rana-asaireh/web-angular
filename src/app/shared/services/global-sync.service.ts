import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class GlobalSyncService {
	private channel: BroadcastChannel = new BroadcastChannel('app-broadcast');

	broadcast(type: string, payload?: any) {
		this.channel.postMessage({ type, payload });
	}

	onMessage(callback: (type: string, payload: any) => void) {
		this.channel.onmessage = ({ data }) => {
			const { type, payload } = data;
			callback(type, payload);
		};
	}

	close() {
		this.channel.close();
	}
}
