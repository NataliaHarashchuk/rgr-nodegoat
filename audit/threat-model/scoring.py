"""Базова оцінка CVSS 3.1 для реєстру загроз РГР. Запуск: python scoring.py"""
import math

METRICS = {
    "AV": {"N": 0.85, "A": 0.62, "L": 0.55, "P": 0.2},
    "AC": {"L": 0.77, "H": 0.44},
    "UI": {"N": 0.85, "R": 0.62},
    "CIA": {"H": 0.56, "L": 0.22, "N": 0.0},
}
PR = {"U": {"N": 0.85, "L": 0.62, "H": 0.27}, "C": {"N": 0.85, "L": 0.68, "H": 0.5}}


def roundup(value: float) -> float:
    scaled = int(round(value * 100000))
    return scaled / 100000 if scaled % 10000 == 0 else (math.floor(scaled / 10000) + 1) / 10


def base_score(vector: str) -> float:
    m = dict(part.split(":") for part in vector.split("/")[1:])
    changed = m["S"] == "C"
    iss = 1 - (1 - METRICS["CIA"][m["C"]]) * (1 - METRICS["CIA"][m["I"]]) * (1 - METRICS["CIA"][m["A"]])
    impact = 7.52 * (iss - 0.029) - 3.25 * (iss - 0.02) ** 15 if changed else 6.42 * iss
    if impact <= 0:
        return 0.0
    exploitability = 8.22 * METRICS["AV"][m["AV"]] * METRICS["AC"][m["AC"]] * PR[m["S"]][m["PR"]] * METRICS["UI"][m["UI"]]
    total = impact + exploitability
    return roundup(min(1.08 * total, 10) if changed else min(total, 10))


P = "CVSS:3.1/"
THREATS = {
    "T-01": P + "AV:N/AC:L/PR:L/UI:N/S:C/C:H/I:H/A:H",
    "T-02": P + "AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:L/A:H",
    "T-03": P + "AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N",
    "T-04": P + "AV:N/AC:L/PR:L/UI:N/S:U/C:L/I:H/A:N",
    "T-05": P + "AV:N/AC:L/PR:L/UI:R/S:C/C:L/I:L/A:N",
    "T-06": P + "AV:N/AC:L/PR:N/UI:R/S:U/C:N/I:H/A:N",
    "T-07": P + "AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:N",
    "T-08": P + "AV:N/AC:H/PR:N/UI:R/S:U/C:H/I:H/A:N",
    "T-09": P + "AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N",
    "T-10": P + "AV:N/AC:L/PR:L/UI:N/S:C/C:H/I:N/A:N",
    "T-11": P + "AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N",
    "T-12": P + "AV:N/AC:L/PR:L/UI:N/S:U/C:N/I:N/A:H",
    "T-13": P + "AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:L/A:N",
    "T-14": P + "AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:N",
    "T-15": P + "AV:A/AC:H/PR:N/UI:N/S:U/C:H/I:L/A:N",
    "T-16": P + "AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N",
    "T-17": P + "AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:L/A:L",
    "T-18": P + "AV:N/AC:L/PR:N/UI:R/S:U/C:N/I:L/A:N",
    "T-19": P + "AV:A/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H",
    "T-20": P + "AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:L/A:N",
    "T-21": P + "AV:N/AC:L/PR:L/UI:N/S:U/C:N/I:L/A:N",
    "T-22": P + "AV:N/AC:L/PR:L/UI:N/S:U/C:N/I:L/A:N",
    "T-23": P + "AV:N/AC:H/PR:N/UI:R/S:U/C:H/I:H/A:N",
    "T-24": P + "AV:N/AC:H/PR:N/UI:R/S:C/C:L/I:L/A:N",
    "T-25": P + "AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H",
    "T-26": P + "AV:N/AC:L/PR:L/UI:N/S:U/C:N/I:N/A:H",
    "T-27": P + "AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:L",
    "T-28": P + "AV:L/AC:L/PR:H/UI:N/S:U/C:N/I:L/A:N",
    "T-29": P + "AV:A/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N",
}

if __name__ == "__main__":
    assert base_score(P + "AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H") == 9.8
    for tid, vector in THREATS.items():
        print(tid, vector, base_score(vector))
