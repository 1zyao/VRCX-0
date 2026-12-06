/**
 * The friend-bio scanner can only walk one friend per interval, so the interval
 * a user picks is not always the interval they get: a roster that needs longer
 * than that to walk makes every setting below the pass duration behave the same.
 *
 * These two values mirror the Rust side, which owns the real calculation
 * (`profile_bio_effective_min_age` in `crates/contracts/src/profile_bio.rs`).
 * They are duplicated here only so the settings page can explain the outcome
 * without a round trip.
 */
export const PROFILE_BIO_SECONDS_PER_FRIEND = 3;
export const PROFILE_BIO_SLACK_MINUTES = 5;

export type ProfileBioScanWindow = {
    /** How long one full pass over the roster takes, in whole minutes. */
    passMinutes: number;
    /** The threshold the scanner actually applies. */
    effectiveMinutes: number;
    /** True when the roster, not the setting, decides the interval. */
    rosterFloored: boolean;
};

export function profileBioScanWindow(
    configuredMinutes: number,
    friendCount: number
): ProfileBioScanWindow {
    const configured =
        Number.isFinite(configuredMinutes) && configuredMinutes > 0
            ? Math.round(configuredMinutes)
            : 0;
    const friends = Math.max(0, Math.floor(friendCount));
    const passMinutes = Math.ceil(
        (friends * PROFILE_BIO_SECONDS_PER_FRIEND) / 60
    );
    return {
        passMinutes,
        effectiveMinutes:
            Math.max(configured, passMinutes) + PROFILE_BIO_SLACK_MINUTES,
        rosterFloored: passMinutes > configured
    };
}
