import { describe, expect, it } from 'vitest';

import {
    PROFILE_BIO_SECONDS_PER_FRIEND,
    PROFILE_BIO_SLACK_MINUTES,
    profileBioScanWindow
} from './profileBioScanWindow';

describe('profileBioScanWindow', () => {
    it('keeps the configured interval when the roster fits inside it', () => {
        expect(profileBioScanWindow(720, 300)).toEqual({
            passMinutes: 15,
            effectiveMinutes: 720 + PROFILE_BIO_SLACK_MINUTES,
            rosterFloored: false
        });
    });

    it('floors the interval at one pass over a large roster', () => {
        // 3000 friends x 3s = 150 minutes, so a 5 minute setting cannot apply.
        expect(profileBioScanWindow(5, 3000)).toEqual({
            passMinutes: 150,
            effectiveMinutes: 150 + PROFILE_BIO_SLACK_MINUTES,
            rosterFloored: true
        });
    });

    it('floors small rosters too, at fifteen minutes for three hundred friends', () => {
        expect(profileBioScanWindow(5, 300)).toEqual({
            passMinutes: 15,
            effectiveMinutes: 20,
            rosterFloored: true
        });
    });

    it('rounds a partial pass up so the hint never understates the wait', () => {
        // 21 friends = 63s, which is more than a whole minute.
        expect(profileBioScanWindow(1, 21).passMinutes).toBe(2);
    });

    it('treats an empty roster as costing no pass time', () => {
        expect(profileBioScanWindow(720, 0)).toEqual({
            passMinutes: 0,
            effectiveMinutes: 720 + PROFILE_BIO_SLACK_MINUTES,
            rosterFloored: false
        });
    });

    it('tolerates garbage input from the numeric field', () => {
        expect(profileBioScanWindow(Number.NaN, 10)).toEqual({
            passMinutes: 1,
            effectiveMinutes: 1 + PROFILE_BIO_SLACK_MINUTES,
            rosterFloored: true
        });
        expect(profileBioScanWindow(-5, -100)).toEqual({
            passMinutes: 0,
            effectiveMinutes: PROFILE_BIO_SLACK_MINUTES,
            rosterFloored: false
        });
    });

    it('matches the three-second scanner pace', () => {
        expect(PROFILE_BIO_SECONDS_PER_FRIEND).toBe(3);
    });
});
